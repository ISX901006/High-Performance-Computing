#include <stdio.h>
#include <omp.h>

int main(void) {
    #pragma omp parallel sections num_threads(3)
    {
        #pragma omp section
        printf("Task A by thread %d\n", omp_get_thread_num());
        #pragma omp section
        printf("Task B by thread %d\n", omp_get_thread_num());
        #pragma omp section
        printf("Task C by thread %d\n", omp_get_thread_num());
    }
    return 0;
}
