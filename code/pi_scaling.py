import time
from numba import njit, prange, set_num_threads

@njit
def pi_serial(n):
    dx = 1.0 / n
    s = 0.0
    for i in range(n):
        x = (i + 0.5) * dx
        s += 4.0 / (1.0 + x * x)
    return s * dx

@njit(parallel=True)
def pi_parallel(n):
    dx = 1.0 / n
    s = 0.0
    for i in prange(n):          # s += ... 會被辨識成 reduction
        x = (i + 0.5) * dx
        s += 4.0 / (1.0 + x * x)
    return s * dx

def best_time(f, n, repeat=5):
    t = []
    for _ in range(repeat):
        t0 = time.perf_counter()
        f(n)
        t.append(time.perf_counter() - t0)
    return min(t)                # 取最小值，減少系統雜訊

if __name__ == "__main__":
    N = 200_000_000
    pi_serial(10); pi_parallel(10)      # 先呼叫一次，排除 JIT 編譯時間
    ts = best_time(pi_serial, N)
    print(f"serial: pi = {pi_serial(N):.12f}, T = {ts:.4f} s")
    set_num_threads(1)
    t1 = best_time(pi_parallel, N)
    print("strong scaling (n 固定)")
    for p in (1, 2, 4):
        set_num_threads(p)
        tp = best_time(pi_parallel, N)
        print(f"p={p}  T={tp:.4f}  absolute={ts/tp:.2f}  relative={t1/tp:.2f}  E={t1/tp/p:.2f}")
    print("weak scaling (n = p * 50,000,000)")
    set_num_threads(1)
    w1 = best_time(pi_parallel, N // 4)
    for p in (1, 2, 4):
        set_num_threads(p)
        wp = best_time(pi_parallel, p * (N // 4))
        print(f"p={p}  T={wp:.4f}  weak efficiency={w1/wp:.2f}")
