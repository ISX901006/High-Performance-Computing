#include <stdio.h>
#include <omp.h>

static void show(const char *name, int *A) {
    printf("%-10s", name);
    for (int i = 0; i <= 10; i++) printf("%3d", A[i]);
    printf("\n");
}
int main(void) {
    int A[11], tmp = 0;
    for (int i = 0; i <= 10; i++) { if (i % 2 == 0) tmp++; A[i] = tmp; }
    show("serial", A);

    for (int p = 2; p <= 4; p += 2) {
        char name[16];
        tmp = 0;
        #pragma omp parallel for num_threads(p) schedule(static) firstprivate(tmp)
        for (int i = 0; i <= 10; i++) { if (i % 2 == 0) tmp++; A[i] = tmp; }
        snprintf(name, sizeof name, "p=%d", p);
        show(name, A);
    }
    #pragma omp parallel for num_threads(4)
    for (int i = 0; i <= 10; i++) A[i] = i / 2 + 1;      /* 改寫成只依賴 i */
    show("fixed p=4", A);
    return 0;
}
