from numba.openmp import njit, openmp_context as openmp
from numba.openmp import omp_get_thread_num
import numpy as np

@njit
def pi_critical(n):
    dx = 1.0 / n
    pi = 0.0
    with openmp("parallel num_threads(4)"):
        s = 0.0                          # 區域內才出現的變數是 private
        with openmp("for private(x)"):
            for i in range(n):
                x = (i + 0.5) * dx
                s += 4.0 / (1.0 + x * x)
        with openmp("critical"):
            pi += s * dx
    return pi

@njit
def owners(n):
    who = np.zeros(n, np.int64)
    with openmp("parallel for num_threads(4) schedule(static, 3)"):
        for i in range(n):
            who[i] = omp_get_thread_num()
    return who

print(f"pi = {pi_critical(10_000_000):.10f}")
print("schedule(static, 3):", owners(12))
