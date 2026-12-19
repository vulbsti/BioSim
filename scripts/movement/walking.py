"""Reduce CC0 walking data to aggregate right-leg profiles for BioSim.

python3 scripts/movement/walking.py "/path/to/ASCII files.zip" > app/body/gaitProfiles.json
Source https://doi.org/10.6084/m9.figshare.13169240.v1
Only the processed right-leg joint angles, force, EMG envelope and stride
duration are read. Keep the download outside this repository.
"""
import io
import json
import sys
import zipfile

import numpy as np


KEYS = {
    "Angles": ["Hip_X", "Knee_X", "Ankle_X"],
    "EMG envelope": ["VL", "BF", "TA", "GAL"],
    "GRF": ["GRF_Z"],
}
NAMES = ["hip", "knee", "ankle", "quad", "hamstring", "shin", "calf", "vertical"]
SPEEDS = [2, 3, 4]


def records(archive, participant, speed):
    base = f"ASCII files/Participant{participant}/Processed_Data/V{speed}/R/"

    def read(path):
        f = io.BytesIO(archive.read(base + path + ".txt"))
        header = f.readline().decode("ascii").split()
        return dict(zip(header, np.loadtxt(f, ndmin=2).T))

    try:
        times = read("StrideTime/StrideTime")
    except KeyError:
        return
    for i, trial in enumerate(times["Trial"]):
        try:
            tables = {key: read(f"{key}/T{int(trial)}") for key in KEYS}
        except KeyError:
            continue  # Some trials do not include EMG
        for stride in ("St1_", "St2_"):
            duration = times[stride + "Time"][i]
            values = np.array([tables[key][stride + column]
                               for key, columns in KEYS.items() for column in columns])
            assert values.shape == (8, 1001)
            if np.isfinite(values).all() and np.isfinite(duration) and duration > 0:
                yield np.vstack([values, np.full((1, 1001), duration)])


def extract(archive):
    participants = []
    counts = np.zeros(len(SPEEDS), dtype=int)
    for number in range(1, 17):
        series = [list(records(archive, number, s)) for s in SPEEDS]
        if all(series):
            # Each contributor is weighted equally, even with different trial counts.
            participants.append([np.median(rows, axis=0) for rows in series])
            counts += [len(rows) for rows in series]

    curves = np.median(participants, axis=0)
    output = {}
    for speed, data, count in zip(SPEEDS, curves, counts):
        # Local averages at 1% increments. Meet the endpoints smoothly at
        # heel strike. Force is left non-periodic for determining toe-off.
        signal = data[:-1].copy()
        signal[:-1, 0] = (signal[:-1, 0] + signal[:-1, -1]) / 2
        indices = (np.arange(0, 1000, 10)[:, None] + np.arange(-5, 6)) % 1000
        reduced = signal[:, indices].mean(axis=2)
        reduced[-1] = signal[-1, :1000:10]
        output[speed] = dict(
            participants=len(participants), strides=int(count),
            duration=round(float(data[-1, 0]), 4),
            **{name: np.round(row, 2).tolist() for name, row in zip(NAMES, reduced)}
        )
    return output


if __name__ == "__main__":
    with zipfile.ZipFile(sys.argv[1]) as raw:
        print(json.dumps(extract(raw), separators=(",", ":"), allow_nan=False))
