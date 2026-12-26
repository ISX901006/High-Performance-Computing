from mpi4py import MPI

comm = MPI.COMM_WORLD
r, p = comm.Get_rank(), comm.Get_size()

def show(name, x):                              # 收回 rank 0 再印，順序才固定
    rows = comm.gather(x, root=0)
    if r == 0:
        print(f"{name:10s}", *(f"P{k}:{v}" for k, v in enumerate(rows)), sep="  ")

show("bcast", comm.bcast("A" if r == 0 else None, root=0))
show("scatter", comm.scatter([10, 20, 30, 40] if r == 0 else None, root=0))
show("gather", comm.gather(r * r, root=0))
show("allgather", comm.allgather(r * r))
show("reduce", comm.reduce(r + 1, op=MPI.SUM, root=0))
show("allreduce", comm.allreduce(r + 1, op=MPI.SUM))
show("scan", comm.scan(r + 1, op=MPI.SUM))
show("alltoall", comm.alltoall([r * 10 + i for i in range(p)]))
