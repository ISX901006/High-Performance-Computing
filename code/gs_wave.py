import time
import numpy as np
from numba import njit, prange

@njit
def serial(u, steps):
    n = u.shape[0]
    c = n // 2
    for _ in range(steps):
        for i in range(1, n - 1):
            for j in range(1, n - 1):
                if not (i == c and j == c):
                    u[i, j] = 0.25 * (u[i+1, j] + u[i-1, j] + u[i, j+1] + u[i, j-1])

@njit(parallel=True)
def wavefront(u, steps):
    n = u.shape[0]
    c = n // 2
    for _ in range(steps):
        for d in range(2, 2 * n - 3):                    # 反對角線 i + j = d
            lo, hi = max(1, d - (n - 2)), min(n - 2, d - 1)
            for i in prange(lo, hi + 1):                 # 同一條線上互不相依
                j = d - i
                if not (i == c and j == c):
                    u[i, j] = 0.25 * (u[i+1, j] + u[i-1, j] + u[i, j+1] + u[i, j-1])

def start(n):
    u = np.zeros((n, n))
    u[n // 2, n // 2] = 100.0
    return u

serial(start(6), 1); wavefront(start(6), 1)              # 排除 JIT 編譯時間
for n, steps in ((10, 100), (2000, 5)):
    a, b = start(n), start(n)
    t0 = time.perf_counter(); serial(a, steps); t1 = time.perf_counter() - t0
    t0 = time.perf_counter(); wavefront(b, steps); t2 = time.perf_counter() - t0
    print(f"n={n:4d}  identical: {np.array_equal(a, b)}  serial {t1:.4f} s  wavefront {t2:.4f} s")
