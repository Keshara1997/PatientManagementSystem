# 🏥 Clinic Appointment System

A full-stack web application for managing clinic appointments with patient booking and doctor scheduling capabilities. Built with FastAPI, React, TypeScript, and PostgreSQL.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Docker Setup (Recommended)](#docker-setup-recommended)
  - [Local Development Setup](#local-development-setup)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Sample Data](#sample-data)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The Clinic Appointment System enables patients to:
- Register and login securely
- Search for doctors by specialty
- View available time slots
- Book appointments with double-booking protection
- View and cancel upcoming appointments

Doctors can:
- View their weekly schedule
- Manage their availability
- See patient appointments

## ✨ Features

### Core Features
- ✅ **Patient Registration & Login** - Secure JWT-based authentication
- ✅ **Doctor Search** - Search and filter doctors by specialty
- ✅ **Appointment Booking** - Book available slots with real-time availability
- ✅ **Double-Booking Protection** - Prevent overlapping appointments
- ✅ **Appointment Management** - View upcoming appointments and cancel if needed
- ✅ **Doctor Schedule** - View weekly schedule with appointment details
- ✅ **Role-Based Access** - Separate views and permissions for patients and doctors
- ✅ **Availability Management** - Doctors can set and manage their working hours

### Technical Features
- ✅ **RESTful API** - Well-structured endpoints with proper HTTP status codes
- ✅ **Database Constraints** - Prevent bad data at database level
- ✅ **Input Validation** - Comprehensive validation with Pydantic
- ✅ **Error Handling** - Consistent error responses with meaningful messages
- ✅ **Testing** - Unit and integration tests for critical business logic
- ✅ **Docker Support** - Containerized application with docker-compose
- ✅ **Type Safety** - Full TypeScript support on frontend

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.9+)
- **ORM**: SQLAlchemy 2.0
- **Database**: PostgreSQL 15
- **Authentication**: JWT with bcrypt/pbkdf2 hashing
- **Validation**: Pydantic v2
- **Testing**: Pytest
- **Migration**: Alembic

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Icons**: Lucide React

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose