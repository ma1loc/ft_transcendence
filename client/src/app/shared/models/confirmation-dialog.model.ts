export enum DialogType {
    normal,
    danger,
}

export interface DialogRequest
{
    title: string,
    message: string,
    iconName: string,
	confirmButtonLabel: string
    cancelButtonLabel: string
    type?: DialogType;
}
