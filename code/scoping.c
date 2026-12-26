#include <stdio.h>
#include <omp.h>

int main(void) {
    int a = 5, b = 10, c = 20, d = -1;
    #pragma omp parallel num_threads(3) default(none) shared(a) private(b) firstprivate(c)
    {
        b = omp_get_thread_num();      /* private 的初值不定，先寫再用 */
        c += omp_get_thread_num();     /* firstprivate 從 20 開始 */
        #pragma omp critical
        printf("thread %d: a=%d b=%d c=%d\n", omp_get_thread_num(), a, b, c);
    }
    #pragma omp parallel for num_threads(3) lastprivate(d)
    for (int i = 0; i < 8; i++) d = i * i;
    printf("outside : a=%d b=%d c=%d d=%d\n", a, b, c, d);
    return 0;
}
