def cut(edges, side):
    return sum(side[u] != side[v] for u, v in edges)

def refine(edges, side):
    """簡化的 KL：反覆找能讓 cut 降最多的一組交換"""
    while True:
        best, pair = cut(edges, side), None
        for a in side:
            for b in side:
                if side[a] == 0 and side[b] == 1:
                    side[a], side[b] = 1, 0              # 試換
                    if cut(edges, side) < best:
                        best, pair = cut(edges, side), (a, b)
                    side[a], side[b] = 0, 1              # 換回來
        if pair is None:
            return side
        a, b = pair
        side[a], side[b] = 1, 0
        print(f"swap {a} <-> {b}, cut = {best}")

edges = [(0,1), (1,2), (2,3), (4,5), (5,6), (6,7), (0,4), (3,7)]
side = {0: 0, 1: 0, 2: 1, 3: 0, 4: 1, 5: 1, 6: 0, 7: 1}
print("start cut =", cut(edges, side))
refine(edges, side)
print("group 0:", [v for v in side if side[v] == 0], " cut =", cut(edges, side))
