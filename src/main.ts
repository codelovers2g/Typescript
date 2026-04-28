import { StateStore } from './core/StateStore';
import { DeviceRenderer } from './ui/DeviceRenderer';
import { SmartDevice, IDevice, DeviceArea, DeviceType } from './domain/DeviceModel';
import { createIcons, Moon, Sun, PlusCircle } from 'lucide';

const store = new StateStore<IDevice>();
const renderer = new DeviceRenderer('device-display');

const addBtn = document.getElementById('add-device') as HTMLButtonElement;
const nameInput = document.getElementById('device-name') as HTMLInputElement;
const areaSelect = document.getElementById('device-area') as HTMLSelectElement;
const typeSelect = document.getElementById('device-type') as HTMLSelectElement;
const themeBtn = document.getElementById('theme-toggle') as HTMLButtonElement;

// Encapsulating theme state in document attribute for CSS-driven styling

const handleThemeToggle = () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    
    html.setAttribute('data-theme', next);
    
    // Manual icon re-hydration required when DOM updates outside of initial lifecycle

    createIcons({
        icons: { Moon, Sun, PlusCircle }
    });
    
    themeBtn.querySelector('#theme-text')!.textContent = isDark ? 'Dark Mode' : 'Light Mode';
    
    localStorage.setItem('lumina-theme', next);
};

// Using domain-driven creation to ensure data integrity before state insertion

const handleAddDevice = () => {
    const name = nameInput.value.trim();
    const area = areaSelect.value as DeviceArea;
    const type = typeSelect.value as DeviceType;

    if (!name) {
        // Implementing ephemeral visual feedback to maintain UX flow without blocking alerts

        nameInput.style.borderColor = 'var(--danger)';
        nameInput.placeholder = 'Name is required!';
        setTimeout(() => {
            nameInput.style.borderColor = '';
            nameInput.placeholder = 'e.g. Living Room Lamp';
        }, 2000);
        return;
    }

    const device = new SmartDevice(name, area, type);
    store.add(device);

    nameInput.value = '';
    nameInput.focus();
};

addBtn.addEventListener('click', handleAddDevice);
themeBtn.addEventListener('click', handleThemeToggle);

nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddDevice();
});

// Reactive binding between state changes and DOM reconciliation
store.subscribe((devices) => {
    renderer.sync(devices, (id) => {
        store.update(id, (device) => {
            if (device instanceof SmartDevice) {
                return device.copyWith({ isActive: !device.isActive });
            }
            return { ...device, isActive: !device.isActive };
        });
    });
});

const savedTheme = localStorage.getItem('lumina-theme') ?? 'light';
if (savedTheme === 'dark') handleThemeToggle();

createIcons({
    icons: { Moon, Sun, PlusCircle }
});

store.add(new SmartDevice('Hallway Light', 'Living Room', 'Lighting'));

console.log('✨ Lumina Home Orchestrator Online.');
