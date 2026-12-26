a, b, d, n = 0.0, 1.0, 0.1, 10

x, area, count = a, 0.0, 0
while x < b:                          # 用浮點數當計數器
    area += 0.5 * (x + (x + d)) * d
    x += d
    count += 1
print(f"float loop: {count} intervals, area = {area:.4f}")

area = sum(0.5 * ((a + i*d) + (a + i*d + d)) * d for i in range(n))
print(f"int loop  : {n} intervals, area = {area:.4f}")
