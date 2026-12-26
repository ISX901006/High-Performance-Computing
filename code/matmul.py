import time
import numpy as np
from numba import njit

@njit
def ijk(a, b, c):
    n = a.shape[0]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                c[i, j] += a[i, k] * b[k, j]

@njit
def ikj(a, b, c):
    n = a.shape[0]
    for i in range(n):
        for k in range(n):
            for j in range(n):
                c[i, j] += a[i, k] * b[k, j]

w = np.zeros((2, 2)); ijk(w, w, w.copy()); ikj(w, w, w.copy())   # 排除 JIT 編譯時間
rng = np.random.default_rng(0)
for n in (256, 512, 1024):
    a, b = rng.random((n, n)), rng.random((n, n))
    out = []
    for f in (ijk, ikj):
        c = np.zeros((n, n))
        t0 = time.perf_counter(); f(a, b, c); t = time.perf_counter() - t0
        out.append(2 * n**3 / t / 1e9)
    print(f"n={n:4d}  ijk {out[0]:.2f} GFLOPS  ikj {out[1]:.2f} GFLOPS")
