"use server";

import { prisma } from "@/lib/prisma";
import { encrypt, getSession } from "@/lib/auth";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

const ONE_DAY = 24 * 60 * 60 * 1000;
const DEFAULT_PASSWORD = "ChangeMe123!";

export async function resetPassword(formData: FormData) {
  const username = formData.get("username") as string;
  
  if (!username) {
    return { error: "Username is required" };
  }

  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    // Return success even if user not found to prevent enumeration
    return { success: true, message: "If the user exists, the password has been reset to default." };
  }

  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  await prisma.user.update({
    where: { username },
    data: {
      password_hash: hashedPassword,
      must_change_password: true,
    },
  });

  return { success: true, message: `Password reset to default (${DEFAULT_PASSWORD}). Please login and change it.` };
}

export async function changePassword(formData: FormData) {
  const session = await getSession();
  if (!session || !session.user) {
    return { error: "Unauthorized" };
  }

  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!newPassword || !confirmPassword) {
    return { error: "Both fields are required" };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Passwords do not match" };
  }

  if (newPassword.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      password_hash: hashedPassword,
      must_change_password: false,
    },
  });

  redirect("/dashboard");
}

export async function register(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  if (!username || !password) {
    return { error: "Username and password are required" };
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { username },
  });

  if (existingUser) {
    return { error: "Username already exists" };
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  // Note: For public registration, we might assume role USER and must_change_password false (since they set it themselves)
  // OR strictly follow SRS: "Default password" flow.
  // But user asked for "Input data for both login and register", implying they set password.
  // So we will set must_change_password = false for self-registered users.
  const user = await prisma.user.create({
    data: {
      username,
      password_hash: hashedPassword,
      role: "USER",
      must_change_password: false, // User set their own password
    },
  });

  // Create session
  const expires = new Date(Date.now() + ONE_DAY);
  const session = await encrypt({ 
    user: { 
      id: user.id, 
      username: user.username, 
      role: user.role,
      must_change_password: user.must_change_password 
    }, 
    expires 
  });

  const cookieStore = await cookies();
  cookieStore.set("session", session, { expires, httpOnly: true });

  redirect("/");
}

export async function login(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  if (!username || !password) {
    return { error: "Username and password are required" };
  }

  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user || !user.is_active) {
    return { error: "Invalid credentials or account inactive" };
  }

  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    return { error: "Invalid credentials" };
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { last_login_at: new Date() },
  });

  // Create session
  const expires = new Date(Date.now() + ONE_DAY);
  const session = await encrypt({ 
    user: { 
      id: user.id, 
      username: user.username, 
      role: user.role,
      must_change_password: user.must_change_password
    }, 
    expires 
  });

  const cookieStore = await cookies();
  cookieStore.set("session", session, { expires, httpOnly: true });

  if (user.must_change_password) {
    redirect("/change-password");
  }

  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
  redirect("/login");
}
