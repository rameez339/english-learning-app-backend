import express from 'express';
import { userRouter } from './user/userRouter';
import { contentRouter } from './content/contentRouter';
const router = express.Router();

// Register module routers
router.use('/users', userRouter);
router.use('/content', contentRouter);
// Add other routers here

export default router;