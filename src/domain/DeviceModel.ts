export type DeviceType = 'Lighting' | 'Climate' | 'Security' | 'Entertainment';
export type DeviceArea = 'Living Room' | 'Kitchen' | 'Bedroom' | 'Office' | 'Garden';
export type DeviceId = `dev-${string}`;

export interface IDevice {
    readonly id: DeviceId;
    readonly name: string;
    readonly area: DeviceArea;
    readonly type: DeviceType;
    readonly isActive: boolean;
}

export class SmartDevice implements IDevice {
    public readonly id: DeviceId;
    
    constructor(
        public readonly name: string,
        public readonly area: DeviceArea,
        public readonly type: DeviceType,
        public readonly isActive: boolean = false,
        id?: DeviceId
    ) {
        this.id = id ?? `dev-${Math.random().toString(36).substring(2, 9)}`;
    }

    //Implements a functional update pattern to ensure state predictability.
    public copyWith(updates: Partial<IDevice>): SmartDevice {
        return new SmartDevice(
            updates.name ?? this.name,
            updates.area ?? this.area,
            updates.type ?? this.type,
            updates.isActive ?? this.isActive,
            this.id
        );
    }
}
