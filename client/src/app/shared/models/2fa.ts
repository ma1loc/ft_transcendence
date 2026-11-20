
// > Request
export type TwoFactorRequest = {
  enable?: boolean;
  twoFactorCode?: string;
};

// > Response
export type TwoFactorResponse = {
  sharedKey: string;
  recoveryCodesLeft: number;
  isTwoFactorEnabled: boolean;
};
