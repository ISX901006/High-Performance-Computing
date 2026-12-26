import time
from numba import njit

@njit
def total(n):
    s = 0.0
    for i in range(n):
        s += 1.0 / (i + 1.0)
    return s

for k in range(3):
    t0 = time.perf_counter()
    total(10_000_000)
    print(f"call {k + 1}: {time.perf_counter() - t0:.4f} s")
