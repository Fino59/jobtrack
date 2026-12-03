export type ApplicationStatus =
  | 'wishlist'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected';

export type Application = {
  id: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  createdAt: string;
};

export type CreateApplicationInput = {
  company: string;
  position: string;
};

export type UpdateApplicationInput = CreateApplicationInput & {
  status?: ApplicationStatus;
};
