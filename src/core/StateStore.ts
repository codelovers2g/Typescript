/**
 * Centralized State Container
 * Implements an observer pattern for reactive UI updates while enforcing immutability via read-only access.
 */
export class StateStore<T extends { id: string }> {
    #items: T[] = [];
    #listeners: Array<(items: readonly T[]) => void> = [];

    public getAll(): readonly T[] {
        return Object.freeze([...this.#items]);
    }

    public add(item: T): void {
        this.#items.unshift(item);
        this.notify();
    }

    public update(id: string, updateFn: (item: T) => T): void {
        const index = this.#items.findIndex(i => i.id === id);
        if (index !== -1) {
            this.#items[index] = updateFn(this.#items[index]);
            this.notify();
        }
    }

    public subscribe(listener: (items: readonly T[]) => void): void {
        this.#listeners.push(listener);
        listener(this.getAll());
    }

    private notify(): void {
        const state = this.getAll();
        this.#listeners.forEach(l => l(state));
    }
}
