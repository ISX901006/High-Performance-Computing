def serial_fraction(s, p):
    """由實測 speedup s 反推 Amdahl 的 alpha"""
    return (1 / s - 1 / p) / (1 - 1 / p)

T = {1: 60.0, 2: 33.0, 4: 19.5, 8: 12.75}      # 題目給的執行時間（秒）
for p in (2, 4, 8):
    s = T[1] / T[p]
    print(f"p={p}  S={s:.3f}  E={s/p:.3f}  cost={p*T[p]:.1f}  alpha={serial_fraction(s, p):.3f}")
