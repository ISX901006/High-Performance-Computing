#include <stdio.h>

int owner(int i, int p, int b)       { return (i / b) % p; }
int local_index(int i, int p, int b) { return (i / (b * p)) * b + i % b; }

int main(void) {
    int n = 12, p = 3, b = 2;
    for (int i = 0; i < n; i++)
        printf("%d:P%d[%d] ", i, owner(i, p, b), local_index(i, p, b));
    printf("\n");
    return 0;
}
