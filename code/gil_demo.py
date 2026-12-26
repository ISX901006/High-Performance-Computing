import sys, threading, time

def work(n):
    s = 0
    for i in range(n):
        s += i * i
    return s

N = 20_000_000
t0 = time.perf_counter()
work(N)
t_serial = time.perf_counter() - t0

threads = [threading.Thread(target=work, args=(N // 4,)) for _ in range(4)]
t0 = time.perf_counter()
for t in threads: t.start()
for t in threads: t.join()
t_threads = time.perf_counter() - t0

print("GIL enabled:", sys._is_gil_enabled())
print(f"1 thread : {t_serial:.2f} s")
print(f"4 threads: {t_threads:.2f} s  speedup = {t_serial/t_threads:.2f}")
