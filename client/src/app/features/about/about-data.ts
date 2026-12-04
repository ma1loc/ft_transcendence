export const team = [
  {
    id: "imane",
    letter: "A",
    name: "Imane Joubair",
    initials: "IJ",
    github: "ImaneJb1",
    role: "techLead",
  },
  {
    id: "mohamed",
    letter: "B",
    name: "Mohamed Boussetta",
    initials: "MB",
    github: "medob6",
    role: "developer",
  },
  {
    id: "alae",
    letter: "C",
    name: "Alae Azzaoui",
    initials: "AA",
    github: "AzzaouiAlae",
    role: "developer",
  },
  {
    id: "youness",
    letter: "D",
    name: "Youness Anflous",
    initials: "YA",
    github: "ma1loc",
    role: "productOwner",
  },
  {
    id: "ilyas",
    letter: "E",
    name: "Ilyas Meslakiam",
    initials: "IM",
    github: "meslakiam",
    role: "projectManager",
  },
] as const;

const [imane, mohamed, alae] = team;

type TeamMember = (typeof team)[number];

type Feature = {
  id: string;
  owners: readonly TeamMember[];
};

type FeatureArea = {
  id: string;
  layers: {
    id: string;
    rows: Feature[];
  }[];
};

export const features: FeatureArea[] = [
  {
    id: "shop",
    layers: [
      {
        id: "app",
        rows: [
          {
            id: "homePage",
            owners: [alae],
          },
          {
            id: "shopListAndPages",
            owners: [alae],
          },
          {
            id: "searchFiltersAndSort",
            owners: [alae],
          },
          {
            id: "productPageAndPhotoGallery",
            owners: [alae],
          },
          {
            id: "cartPage",
            owners: [alae],
          },
          {
            id: "sellerPageProducts",
            owners: [alae],
          },
          {
            id: "followAShop",
            owners: [alae],
          },
          {
            id: "onlineDot",
            owners: [alae],
          },
          {
            id: "followingAndFollowersPage",
            owners: [alae],
          },
        ],
      },
      {
        id: "server",
        rows: [
          {
            id: "productsApiListFiltersSearch",
            owners: [imane, mohamed],
          },
          {
            id: "redisCache",
            owners: [imane],
          },
          {
            id: "redisCartCommands",
            owners: [mohamed, alae],
          },
          {
            id: "currentStockInCartResponses",
            owners: [mohamed, alae],
          },
          {
            id: "sellerProfileApi",
            owners: [imane, mohamed],
          },
          {
            id: "followAndUnfollowApi",
            owners: [imane],
          },
          {
            id: "followersAndFollowingListsApi",
            owners: [mohamed],
          },
        ],
      },
    ],
  },
];
