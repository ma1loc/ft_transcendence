export enum DialogType {
    normal,
    danger,
}

export interface DialogRequest
{
    title: string,
    message: string,
    confirmButtonLabel: string
    cancelButtonLabel: string
    type?: DialogType;
}
