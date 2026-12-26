import time
from numba.openmp import njit, openmp_context as openmp
from numba.openmp import omp_set_num_threads, omp_get_wtime

@njit
def pi_omp(n):
    dx = 1.0 / n
    s = 0.0
    with openmp("parallel for private(x) reduction(+:s)"):
        for i in range(n):
            x = (i + 0.5) * dx
            s += 4.0 / (1.0 + x * x)
    return s * dx

pi_omp(10)                        # 排除 JIT 編譯時間
n = 200_000_000
t1 = None
for p in (1, 2, 4):
    omp_set_num_threads(p)
    ts = []
    for _ in range(5):
        t0 = time.perf_counter(); v = pi_omp(n); ts.append(time.perf_counter() - t0)
    t1 = t1 or min(ts)
    print(f"p={p}  pi={v:.12f}  T={min(ts):.4f} s  S={t1/min(ts):.2f}")
