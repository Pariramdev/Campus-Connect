"""Compare 100 individual HTTP requests with one vectorized batch request."""
import time
from simulate_traffic import post, students_for


def main():
    students = students_for(100, seed=5)
    start = time.perf_counter()
    singles = [post('/predict', student) for student in students]
    one_by_one = time.perf_counter() - start
    start = time.perf_counter()
    batch = post('/predict/batch', {'students': students})
    elapsed = time.perf_counter() - start
    assert batch['predictions'] == singles, 'Batch results differ from individual predictions'
    print(f'100 separate calls: {one_by_one * 1000:.0f} ms')
    print(f'1 batch call: {elapsed * 1000:.0f} ms')
    print(f'Batch is about {one_by_one / elapsed:.1f} times faster')


if __name__ == '__main__':
    main()
