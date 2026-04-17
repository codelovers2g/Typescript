/**
 * Latest Version Used: TypeScript 5.4+
 * File Purpose: Comprehensive Type-Safe DOM Access and Interaction Manager
 */

/**
 * JS INTEROP EXAMPLE: Calling an external/legacy JavaScript function.
 * This function 'legacyNotify' is assumed to be defined in a global .js file.
 */
declare function legacyNotify(message: string, options: { duration?: number }): void;

/**
 * Represents a Registry of DOM elements with their corresponding types.
 * Using 'satisfies' and 'as const' ensures perfect type inference.
 */
const ElementRegistry = {
    mainContainer: '#app-root',
    submitBtn: '.btn-submit',
    userInput: 'input[name="username"]',
    errorMessage: '#error-display',
} as const satisfies Record<string, string>;

type RegistryKeys = keyof typeof ElementRegistry;

/*
 * A production-quality DOM Controller that leverages modern TypeScript features
 * for absolute type safety when interacting with the Document Object Model.
 */
export class DOMAccessManager {
    private elementCache = new Map<string, HTMLElement>();

    constructor() {
        console.log("DOMAccessManager initialized for the latest Web APIs.");
    }

    /**
     * Type-safe Query Selector
     * @param selector The CSS selector string
     * @param context Optional element to search within
     */
    public query<T extends HTMLElement>(selector: string, context: ParentNode = document): T | null {
        return context.querySelector<T>(selector);
    }

    /*
     * Required Utility: Ensures an element exists or throws a helpful error.
     */
    public getOrThrow<T extends HTMLElement>(selector: string): T {
        const element = this.query<T>(selector);
        if (!element) {
            throw new Error(`[DOMAccessManager] Required element not found: ${selector}`);
        }
        return element;
    }

    /**
     * Event Delegation Pattern
     * Modern approach to handle multiple similar child elements efficiently.
     */
    public delegate<K extends keyof HTMLElementEventMap>(
        parent: HTMLElement,
        selector: string,
        type: K,
        handler: (event: HTMLElementEventMap[K], target: HTMLElement) => void
    ): void {
        parent.addEventListener(type, (event) => {
            const potentialTarget = (event.target as HTMLElement).closest<HTMLElement>(selector);
            if (potentialTarget && parent.contains(potentialTarget)) {
                handler(event as HTMLElementEventMap[K], potentialTarget);
            }
        });
    }

    /**
     * This section demonstrates advanced features like:
     * 'const' Type Parameters (introduced in 5.0, refined in later versions)
     * Improved Closure Narrowing (5.4)
     * Template Literal Types for dynamic class management
     * Uses 'const' type parameter to preserve literal types of the 'config' object,
     * allowing for exact property inference without manually adding 'as const' everywhere.
     */
    public applyTheme<const T extends { theme: 'dark' | 'light'; accent: string }>(config: T): void {
        const root = document.documentElement;
        
        // TypeScript 5.4 improved narrowing in closures:
        // Even if we use a callback or inner function, 'config.theme' remains narrowed.
        const updateStyles = () => {
            root.classList.remove('theme-dark', 'theme-light');
            root.classList.add(`theme-${config.theme}`); // config.theme is 'dark' | 'light'
            root.style.setProperty('--accent-color', config.accent);
        };

        updateStyles();
    }

    // Uses 'satisfies' for data validation while maintaining the most specific type.
    public registerMetadata(data: unknown) {
        // We validate that our local config matches a specific schema
        const localMeta = {
            version: "2.0.0",
            timestamp: Date.now(),
            env: "production"
        } satisfies Record<string, string | number>;

        // localMeta.env is still inferred as exactly "production", not just 'string'
        console.log(`Setting up ${localMeta.env} environment...`);
        return { ...localMeta, source: data };
    }

    // Uses Template Literal Types to ensure strict BEM naming or similar patterns.
    public setStatusAttribute<T extends 'success' | 'loading' | 'error'>(
        element: HTMLElement, 
        status: T
    ): void {
        const attrName: `data-state-${string}` = `data-state-${status}`;
        element.setAttribute(attrName, 'active');
        
        // Cleanup other states
        ['success', 'loading', 'error'].filter(s => s !== status).forEach(s => {
            element.removeAttribute(`data-state-${s}`);
        });
    }

    /* 
     * JS Interoperability Example: Calling an external JavaScript function.
     * Demonstrates how to bridge modern TypeScript with legacy/external scripts.
     */
    public triggerLegacyAlert(msg: string): void {
        console.log("Preparing to call external JS...");
        
        // TypeScript ensures we pass the correct types to our declared JS function
        try {
            if (typeof legacyNotify === 'function') {
                legacyNotify(msg, { duration: 3000 });
            } else {
                console.warn("legacyNotify is not defined in the global scope.");
            }
        } catch (error) {
            console.error("Failed to call JS function:", error);
        }
    }
}

/**
 * Example Usage (Working Implementation)
 */
const manager = new DOMAccessManager();

// Using the registry and satisfies
const appRoot = manager.getOrThrow<HTMLDivElement>(ElementRegistry.mainContainer);

// Applying a theme with const type parameter benefits
manager.applyTheme({
    theme: 'dark',
    accent: '#00ffcc'
});

// Setting status with template literal validation
manager.setStatusAttribute(appRoot, 'success');

// Calling external JavaScript (Interop demo)
manager.triggerLegacyAlert("Welcome to the modern TypeScript Reference!");

console.log("Modern DOM Implementation loaded successfully.");
