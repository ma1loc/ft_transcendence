// A seller, as everyone can see them: no email, no address
export type Seller = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  productCount: number;
  followerCount: number;
  isFollowing: boolean;
};

// What the hub sends when a seller changes (name, photo, followers) or is deleted
export type SellerEvent = {
  id: string;
};
