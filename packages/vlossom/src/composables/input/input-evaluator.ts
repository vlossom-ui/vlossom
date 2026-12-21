type Task<R> = () => R | PromiseLike<R>;

export function isThenable<R>(value: R | PromiseLike<R>): value is PromiseLike<R> {
    return typeof (value as PromiseLike<R> | null | undefined)?.then === 'function';
}

export function toErrorText(error: unknown): string {
    return error instanceof Error && error.message ? error.message : String(error);
}

export function createEvaluator<R>(apply: (results: R[]) => void, recover: (error: unknown) => R) {
    let runId = 0;
    let latestRun: Promise<void> = Promise.resolve();

    async function evaluate(tasks: Task<R>[]) {
        const id = ++runId;
        const results: R[] = [];
        const pending: PromiseLike<R>[] = [];

        tasks.forEach((task) => {
            let result: R | PromiseLike<R>;
            try {
                result = task();
            } catch (error) {
                result = recover(error);
            }
            if (isThenable(result)) {
                pending.push(result);
            } else {
                results.push(result);
            }
        });

        apply(results);
        if (pending.length === 0) {
            return;
        }

        const settled = await Promise.allSettled(pending);
        // drop results of outdated runs (value or tasks changed while pending)
        if (id !== runId) {
            return;
        }
        apply([
            ...results,
            ...settled.map((result) => (result.status === 'fulfilled' ? result.value : recover(result.reason))),
        ]);
    }

    function run(tasks: Task<R>[]): Promise<void> {
        latestRun = evaluate(tasks);
        return latestRun;
    }

    // resolves once the latest run (including any started while waiting) has finished
    async function wait(): Promise<void> {
        const current = latestRun;
        await current;
        if (current !== latestRun) {
            return wait();
        }
    }

    return { run, wait };
}
