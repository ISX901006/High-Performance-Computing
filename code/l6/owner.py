def owner(i, p, b):
    return (i // b) % p

def local_index(i, p, b):
    return (i // (b * p)) * b + i % b

n, p, b = 12, 3, 2
print(*(f"{i}:P{owner(i, p, b)}[{local_index(i, p, b)}]" for i in range(n)))
