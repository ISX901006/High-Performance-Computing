import numpy as np

n = 3
a = np.array([[1, 2, 3],
              [4, 5, 6]], dtype=np.float64)   # NumPy 預設也是 row-major
s = 0.0
for i in range(2):
    for j in range(n):
        s += a[i, j]

p = a.ravel()                 # 攤平後的一維順序，就是記憶體裡的順序
print("sum =", s)
print("p[3] =", p[3], ", a[1,0] =", a[1, 0])
print("strides =", a.strides)   # (跳一列的 bytes, 跳一行的 bytes)
