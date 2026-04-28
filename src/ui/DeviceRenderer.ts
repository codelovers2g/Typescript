import { IDevice, DeviceId } from '../domain/DeviceModel';
import { 
    createIcons, 
    Lamp, 
    Thermometer, 
    ShieldCheck, 
    Music, 
    Settings,
    MapPin
} from 'lucide';

export class DeviceRenderer {
    #container: HTMLElement;
    #cards: Map<DeviceId, HTMLElement> = new Map();

    constructor(containerId: string) {
        const el = document.getElementById(containerId);
        if (!el) throw new Error(`Display #${containerId} not found`);
        this.#container = el;
    }

    public sync(devices: readonly IDevice[], onToggle: (id: DeviceId) => void): void {
        if (devices.length === 0) {
            this.#container.innerHTML = `
                <div id="empty-state-placeholder" class="empty-state-message">
                    <p>No devices connected. Add one to get started.</p>
                </div>
            `;
            this.#cards.clear();
            return;
        }

        // Targeted removal of empty state message
        if (document.getElementById('empty-state-placeholder')) {
            this.#container.innerHTML = '';
        }

        const currentIds = new Set(devices.map(d => d.id));

        // Remove cards for devices that are no longer present
        for (const [id, card] of this.#cards.entries()) {
            if (!currentIds.has(id)) {
                card.remove();
                this.#cards.delete(id);
            }
        }

        // Add or update cards
        devices.forEach(device => {
            let card = this.#cards.get(device.id);

            if (card) {
                // Surgical update: only update what's necessary
                this.updateCardState(card, device);
            } else {
                // Create new card
                card = this.createCard(device, onToggle);
                this.#container.appendChild(card);
                this.#cards.set(device.id, card);
            }
        });

        this.refreshIcons();
    }

    private createCard(device: IDevice, onToggle: (id: DeviceId) => void): HTMLElement {
        const card = document.createElement('article');
        card.className = `device-card ${device.isActive ? 'active' : ''}`;
        card.dataset.id = device.id;

        const iconName = this.getIconName(device.type);

        card.innerHTML = `
            <div class="device-header">
                <div class="device-icon">
                    <i data-lucide="${iconName}"></i>
                </div>
            </div>
            <div class="device-info">
                <h3>${this.escape(device.name)}</h3>
                <p>
                    <i data-lucide="map-pin" style="width: 14px; height: 14px; vertical-align: middle;"></i>
                    ${device.area} • ${device.type}
                </p>
            </div>
        `;

        card.addEventListener('click', () => onToggle(device.id));

        return card;
    }

    private updateCardState(card: HTMLElement, device: IDevice): void {
        const wasActive = card.classList.contains('active');
        if (wasActive !== device.isActive) {
            card.classList.toggle('active', device.isActive);
        }
        
        // Update name if changed
        const h3 = card.querySelector('h3');
        if (h3 && h3.textContent !== device.name) {
            h3.textContent = device.name;
        }
    }

    private refreshIcons(): void {
        createIcons({
            icons: { Lamp, Thermometer, ShieldCheck, Music, Settings, MapPin }
        });
    }

    private getIconName(type: string): string {
        switch (type) {
            case 'Lighting': return 'lamp';
            case 'Climate': return 'thermometer';
            case 'Security': return 'shield-check';
            case 'Entertainment': return 'music';
            default: return 'settings';
        }
    }

    private escape(str: string): string {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}
