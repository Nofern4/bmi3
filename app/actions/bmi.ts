"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function addBMIRecord(formData: FormData) {
  const session = await getSession();
  console.log("addBMIRecord session:", session); // Debug logging
  if (!session || !session.user) {
    console.log("addBMIRecord: No session found, redirecting to login");
    redirect("/login");
  }

  const weight = parseFloat(formData.get("weight") as string);
  const height = parseFloat(formData.get("height") as string);
  const dateStr = formData.get("record_date") as string;
  const record_date = dateStr ? new Date(dateStr) : new Date();

  if (isNaN(weight) || isNaN(height) || weight <= 0 || height <= 0) {
    return { error: "Please enter valid weight and height" };
  }

  // Calculate BMI
  // height in cm -> m
  const heightInM = height / 100;
  const bmi = parseFloat((weight / (heightInM * heightInM)).toFixed(2));

  // Determine Category
  let category = "";
  if (bmi < 18.5) category = "น้ำหนักน้อย / ผอม";
  else if (bmi <= 22.9) category = "ปกติ";
  else if (bmi <= 24.9) category = "ท้วม";
  else if (bmi <= 29.9) category = "อ้วนระดับ 1";
  else category = "อ้วนระดับ 2";

  try {
    await prisma.bMIRecord.create({
      data: {
        user_id: session.user.id,
        weight,
        height,
        bmi,
        category,
        record_date,
      },
    });
  } catch (error) {
    console.error("Failed to create BMI record:", error);
    return { error: "Failed to save data" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/history");
  redirect("/dashboard/history");
}

export async function getBMIRecords() {
  const session = await getSession();
  if (!session || !session.user) {
    return [];
  }

  try {
    const records = await prisma.bMIRecord.findMany({
      where: {
        user_id: session.user.id,
      },
      orderBy: {
        record_date: "desc",
      },
    });
    return records;
  } catch (error) {
    console.error("Failed to fetch BMI records:", error);
    return [];
  }
}

export async function getLatestBMIRecord() {
  const session = await getSession();
  if (!session || !session.user) {
    return null;
  }

  try {
    const record = await prisma.bMIRecord.findFirst({
      where: {
        user_id: session.user.id,
      },
      orderBy: {
        record_date: "desc",
      },
    });
    return record;
  } catch (error) {
    console.error("Failed to fetch latest BMI record:", error);
    return null;
  }
}
