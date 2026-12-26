import time
from numba import njit, prange, set_num_threads

@njit(parallel=True)
def pi_parallel(n):
    dx = 1.0 / n
    s = 0.0
    for i in prange(n):
        x = (i + 0.5) * dx
        s += 4.0 / (1.0 + x * x)
    return s * dx

pi_parallel(10)                      # 排除 JIT 編譯時間
BASE = 50_000_000                    # 每個 thread 分到的工作量
t1 = None
for p in (1, 2, 4):
    set_num_threads(p)
    n = BASE * p                     # 問題大小跟著 p 放大
    t0 = time.perf_counter()
    pi = pi_parallel(n)
    t = time.perf_counter() - t0
    t1 = t1 or t
    print(f"p={p}  n={n}  pi={pi:.10f}  T={t:.4f} s  E_weak={t1/t:.2f}")
