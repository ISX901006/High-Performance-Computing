#include <stdio.h>
#include <omp.h>
#define N 1000

int main(void) {
    int A[N];
    int B[4] = {0};                               /* 一定要初始化 */
    for (int i = 0; i < N; i++) A[i] = 1;

    #pragma omp parallel for num_threads(4)       /* 保證 tid 只會是 0 到 3 */
    for (int i = 0; i < N; i++) {
        int tid = omp_get_thread_num();
        B[tid] += A[i];
    }
    printf("B = %d %d %d %d, total = %d\n", B[0], B[1], B[2], B[3], B[0]+B[1]+B[2]+B[3]);

    int total = 0;                                /* 只要總和時，最好的寫法 */
    #pragma omp parallel for reduction(+:total)
    for (int i = 0; i < N; i++) total += A[i];
    printf("reduction total = %d\n", total);
    return 0;
}
