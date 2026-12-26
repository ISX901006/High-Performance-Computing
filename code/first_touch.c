#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#define N 50000000L

int main(void) {
    double *a = malloc(N * sizeof(double));      /* 只保留位址，還沒真的配置記憶體 */

    #pragma omp parallel for schedule(static)    /* 第一次寫入決定資料放在哪個 NUMA node */
    for (long i = 0; i < N; i++) a[i] = 1.0;

    double sum = 0.0;
    #pragma omp parallel for schedule(static) reduction(+:sum)   /* 分配方式要和初始化相同 */
    for (long i = 0; i < N; i++) sum += a[i];

    printf("sum = %.0f\n", sum);
    free(a);
    return 0;
}
