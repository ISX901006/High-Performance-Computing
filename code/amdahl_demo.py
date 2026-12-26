import time
from numba import njit, prange, set_num_threads

@njit
def serial_part(n):
    s = 0.0
    for i in range(n):
        x = (i + 0.5) / n
        s += 4.0 / (1.0 + x * x)
    return s / n

@njit(parallel=True)
def parallel_part(n):
    s = 0.0
    for i in prange(n):
        x = (i + 0.5) / n
        s += 4.0 / (1.0 + x * x)
    return s / n

def program(n, alpha):
    a = serial_part(int(alpha * n))          # 只能由一個 thread 做
    b = parallel_part(int((1 - alpha) * n))  # 可以平行
    return a, b

def best_time(n, alpha, repeat=5):
    t = []
    for _ in range(repeat):
        t0 = time.perf_counter()
        program(n, alpha)
        t.append(time.perf_counter() - t0)
    return min(t)

if __name__ == "__main__":
    n, alpha = 200_000_000, 0.3
    program(100, alpha)                      # 排除 JIT 編譯時間
    set_num_threads(1)
    t1 = best_time(n, alpha)
    for p in (1, 2, 4):
        set_num_threads(p)
        s = t1 / best_time(n, alpha)
        amdahl = 1 / (alpha + (1 - alpha) / p)
        print(f"p={p}  measured S={s:.2f}  Amdahl S={amdahl:.2f}")
