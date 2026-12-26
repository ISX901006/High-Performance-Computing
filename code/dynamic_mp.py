import time
from multiprocessing import Pool
import numpy as np

W = H = 200

def row(i):
    c = np.linspace(-2, 1, W) + 1j * (-1.5 + 3.0 * i / H)
    out = []
    for z0 in c:                       # 純 Python 迴圈，CPU 密集
        z, k = 0j, 0
        while abs(z) <= 2 and k < 300:
            z = z * z + z0
            k += 1
        out.append(k)
    return i, sum(out)

if __name__ == "__main__":
    t0 = time.perf_counter(); ref = [row(i) for i in range(H)]; t1 = time.perf_counter() - t0
    print(f"serial          T={t1:.2f} s")
    with Pool(4) as pool:
        pool.map(abs, range(4))        # 先讓 worker 啟動
        for name, chunk in (("block of 50", 50), ("dynamic, 1", 1)):
            t0 = time.perf_counter()
            got = sorted(pool.imap_unordered(row, range(H), chunksize=chunk))
            t = time.perf_counter() - t0
            print(f"{name:15s} T={t:.2f} s  S={t1/t:.2f}  correct={got == ref}")
