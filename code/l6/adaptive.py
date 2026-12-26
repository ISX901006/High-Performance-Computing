import math

calls = 0
def f(x):
    global calls
    calls += 1
    return math.sqrt(x)                      # 在 x = 0 附近變化很陡

def adaptive(a, b, fa, fb, tol, depth=0, leaves=None):
    m = (a + b) / 2
    fm = f(m)
    big   = (fa + fb) * (b - a) / 2          # 一個大梯形
    small = (fa + fm) * (m - a) / 2 + (fm + fb) * (b - m) / 2     # 兩個小梯形
    if abs(small - big) < tol or depth > 40:
        leaves.append((a, b))
        return small
    return (adaptive(a, m, fa, fm, tol / 2, depth + 1, leaves)
          + adaptive(m, b, fm, fb, tol / 2, depth + 1, leaves))

leaves = []
area = adaptive(0.0, 1.0, f(0.0), f(1.0), 1e-5, leaves=leaves)
n = calls - 1
print(f"adaptive: error={abs(area - 2/3):.1e}  f calls={calls}  leaves={len(leaves)}")
print(f"left half has {sum(b <= 0.5 for a, b in leaves)} leaves, right half {sum(a >= 0.5 for a, b in leaves)}")
h = 1 / n
fixed = h * (sum(math.sqrt(i * h) for i in range(1, n)) + 0.5)
print(f"fixed   : error={abs(fixed - 2/3):.1e}  f calls={n + 1}")
