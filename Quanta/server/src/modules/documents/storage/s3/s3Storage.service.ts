import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { s3Client } from '@/core/storage/s3.bucket';

@Injectable()
export class S3StorageService {
  async insertFileToS3Bucket({
    key,
    body,
  }: {
    key: string;
    body: Buffer;
  }): Promise<string> {
    const response = await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: key,
        Body: body,
        ContentType: 'application/pdf',
      }),
    );

    if (response.$metadata.httpStatusCode !== 200) {
      throw new Error(
        `S3 upload failed with status ${response.$metadata.httpStatusCode}`,
      );
    }
    
    const baseUrl = process.env.AWS_S3_BUCKET_URL!.replace(/\/$/, '');
    const url = `${baseUrl}/${key}`;

    return url;
  }
  async retrieveFileFromS3Bucket({ key }: { key: string }) {
    const response = await s3Client.send(
      new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: key,
      }),
    );

    if (response.$metadata.httpStatusCode !== 200) {
      throw new Error(
        `S3 retrieve failed with status ${response.$metadata.httpStatusCode}`,
      );
    }

    return response;
  }

  async deleteFileFromS3Bucket({ key }: { key: string }) {
    const response = await s3Client.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: key,
      }),
    );
    // S3 answers a delete with 204 No Content
    const status = response.$metadata.httpStatusCode;
    if (status !== 204 && status !== 200) {
      throw new Error(`S3 delete failed with status ${status}`);
    }

    return response;
  }
}; 
