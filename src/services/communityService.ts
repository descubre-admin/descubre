import { findCommunityComments, findCommunityIdeas, findProductUpdates } from "@/repositories/communityRepository";
export const getCommunityIdeas = findCommunityIdeas;
export const getCommunityComments = findCommunityComments;
export const getProductUpdates = findProductUpdates;
