import {
  handleImageSearchRequest,
  type ServerRequestLike,
  type ServerResponseLike,
} from './_lib/imageSearchServer.ts';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

export default async function handler(
  req: ServerRequestLike,
  res: ServerResponseLike
): Promise<void> {
  await handleImageSearchRequest(req, res);
}
