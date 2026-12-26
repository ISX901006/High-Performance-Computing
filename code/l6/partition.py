def block(n, p):
    """前 n % p 個處理器多拿一個"""
    q, r = divmod(n, p)
    lo = [k * q + min(k, r) for k in range(p + 1)]
    return [list(range(lo[k], lo[k + 1])) for k in range(p)]

def cyclic(n, p):
    return [list(range(k, n, p)) for k in range(p)]

def block_cyclic(n, p, b):
    return [[i for i in range(n) if (i // b) % p == k] for k in range(p)]

for name, parts in (("block", block(12, 3)), ("cyclic", cyclic(12, 3)),
                    ("block-cyclic", block_cyclic(12, 3, 2)), ("block, n=14, p=4", block(14, 4))):
    print(f"{name:17s}", parts)

work = [i + 1 for i in range(12)]            # 三角形工作量
for name, parts in (("block", block(12, 3)), ("cyclic", cyclic(12, 3)), ("block-cyclic", block_cyclic(12, 3, 2))):
    load = [sum(work[i] for i in q) for q in parts]
    print(f"{name:17s} load={load}  S={sum(load)/max(load):.2f}")
