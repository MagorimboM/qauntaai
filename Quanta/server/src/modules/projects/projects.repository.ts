import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { prisma } from '@/core/database/postgres';
import type {
  GetListOfProjectsRequest,
  CreateNewProjectRequest,
} from '@/modules/projects/contracts/projects.request.contracts';
import type { GetListOfProjectsResponse } from '@/modules/projects/contracts/projects.response.contracts';

// OWNERSHIP MODEL: userId owns all data; companyId is a tag on it. Projects are
// read by both, so a company's projects only ever include the caller's own.
@Injectable()
export class ProjectsRepository {
  // One page of projects, most recently updated first (so the work the user
  // touched last is on top). Completed projects are included: this is the full
  // list, unlike the dashboard, which shows only unfinished ones.
  async getListOfProjects(
    request: GetListOfProjectsRequest,
  ): Promise<GetListOfProjectsResponse> {
    // A search term matches the project's name or description, ignoring case
    const where = {
      companyId: request.companyId,
      userId: request.userId,
      ...(request.term
        ? {
            OR: [
              {
                name: { contains: request.term, mode: 'insensitive' as const },
              },
              {
                description: {
                  contains: request.term,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    const [rows, totalCount] = await Promise.all([
      prisma.projects.findMany({
        where,
        select: {
          id: true,
          companyId: true,
          name: true,
          type: true,
          status: true,
          updatedAt: true,
          // Only the number of takeoff lines is needed, not the lines themselves
          _count: { select: { takeoffItems: true } },
        },
        skip: (request.page - 1) * request.limit,
        take: request.limit,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.projects.count({ where }),
    ]);

    return {
      totalCount,
      page: request.page,
      limit: request.limit,
      projects: rows.map(({ _count, ...project }) => ({
        ...project,
        numberOfLineItems: _count.takeoffItems,
      })),
    };
  }

  async getSiteAndWindClasses(request: {
    ClerkUserId: string;
    companyId: string;
  }) {
    const response = await prisma.$transaction(async (tx) => {
      // check if the user ahs the

      const user = await tx.users.findFirst({
        where: { clerkId: request.ClerkUserId },
      });
      if (user == undefined || user == null) {
        throw new NotFoundException(
          'user does not exist, cannot get site classes and wind classes',
        );
      }

      const listOfSiteClasses = await tx.siteClasses.findMany({
        where: {
          userId: user.id,
          companyId: request.companyId,
        },
      });

      const listOfWindClasses = await tx.windClasses.findMany({
        where: {
          userId: user.id,
          companyId: request.companyId,
        },
      });

      return {
        siteClasses: listOfSiteClasses,
        windClasses: listOfWindClasses,
      };
    });

    return response;
  }

  async createNewProject(
    clerkId: string,
    companyId: string,
    request: CreateNewProjectRequest,
  ) {
    // get the userId

    const response = await prisma.$transaction(async (tx) => {
      const getUserIdResponse = await tx.users.findFirst({
        where: {
          clerkId: clerkId,
        },
      });

      if (getUserIdResponse == null) {
        throw new NotFoundException(
          'user does not exist, cannot create new project',
        );
      }

      // The chosen site and wind class must be this company's own
      const ownSiteClass = await tx.siteClasses.findFirst({
        where: { id: request.siteClassId, companyId: companyId },
        select: { id: true },
      });
      if (ownSiteClass == null) {
        throw new NotFoundException('That site class was not found');
      }
      const ownWindClass = await tx.windClasses.findFirst({
        where: { id: request.windClassId, companyId: companyId },
        select: { id: true },
      });
      if (ownWindClass == null) {
        throw new NotFoundException('That wind class was not found');
      }

      const response = await tx.projects.create({
        data: {
          siteClassId: ownSiteClass.id,
          windClassId: ownWindClass.id,
          name: request.projectName,
          description: request.projectDescription,
          clientEmail: request.clientEmail,
          address: request.projectAddress,
          city: request.projectCity,
          postcode: request.projectPostCode?.toString(),
          companyId: companyId,
          projectNumber: request.projectNumber,
          siteContactName: request.projectContactName,
          siteContactPhone: request.projectPhoneNumber,
          type: request.projectType,
          userId: getUserIdResponse.id,
        },
      });

      //  {
      //   id: string;
      //   companyId: string | null;
      //   name: string;
      //   type: string;
      //   status: string;
      //   updatedAt: string;
      //   numberOfLineItems: number;
      // };

      const result: any = await prisma.$queryRaw`SELECT
    count(*) AS numberOfLineItems 
    FROM takeoff_items ti
    WHERE  ti."projectId" = ${response.id}`;

      return {
        id: response.id,
        companyId: response.companyId,
        name: response.name,
        type: response.type,
        status: response.status,
        updatedAt: response.updatedAt,
        numberOfLineItems: result[0].numberOfLineItems,
      };
    });
    return response;
  }
}