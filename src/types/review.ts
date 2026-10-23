export type SellerReview = {
  id: string;
  sellerId: string;
  buyerId: string;
  orderId: string;
  rating: number;
  comment?: string;
  createdAt: string;
};

export type SubmitSellerReviewInput = {
  orderId: string;
  rating: number;
  comment?: string;
};
