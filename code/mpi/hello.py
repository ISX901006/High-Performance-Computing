from mpi4py import MPI                  # import 時自動 MPI_Init，結束時自動 Finalize

comm = MPI.COMM_WORLD
print(f"Hello from rank {comm.Get_rank()} of {comm.Get_size()}")
