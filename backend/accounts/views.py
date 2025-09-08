from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from django.contrib.auth import authenticate, login
import json # Import json to parse request body if content-type is not application/json

class RegisterView(APIView):
    def post(self, request):
        # Assuming frontend sends JSON with email, password, full_name
        # If your frontend sends formData, you might need request.POST.get('field_name')
        # or use a DRF Serializer. For simplicity with your current JS, we'll try to parse JSON.
        
        try:
            data = json.loads(request.body) # Parse JSON if not already done by DRF (depends on content-type)
            print("Received data:", data)  # 🔍 DEBUGGING LINE
        except json.JSONDecodeError:
            return Response({'message': 'Invalid JSON'}, status=status.HTTP_400_BAD_REQUEST)

        full_name = data.get('full_name') # Assuming you want to save this
        email = data.get('email')
        password = data.get('password')

        if not email or not password or not full_name:
            return Response({'message': 'Please fill in all required fields'}, status=status.HTTP_400_BAD_REQUEST)

        if not '@' in email or '.' not in email: # Basic email validation
            return Response({'message': 'Please enter a valid email address'}, status=status.HTTP_400_BAD_REQUEST)

        if len(password) < 8: # Basic password length check
             return Response({'message': 'Password must be at least 8 characters long'}, status=status.HTTP_400_BAD_REQUEST)

        User = get_user_model()
        # Check if user already exists
        if User.objects.filter(email=email).exists():
            return Response({'message': 'User with this email already exists'}, status=status.HTTP_409_CONFLICT)
        
        # Django's User model uses 'username'. We'll use email as username for simplicity,
        # or you can set a default username or create a custom user model later.
        # For now, let's use email as username for simplicity.
        try:
            user = User.objects.create_user(username=email, email=email, password=password)
            if full_name:
                partes = full_name.strip().split()
                user.first_name = partes[0]
                user.last_name = " ".join(partes[1:]) if len(partes) > 1 else ''
            user.save()
            
            return Response({'message': 'Registration successful'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            print(f"Error during user creation: {e}")
            return Response({'message': 'Error creating account'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class LoginView(APIView):
    def post(self, request):
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return Response({'message': 'Invalid JSON'}, status=status.HTTP_400_BAD_REQUEST)

        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return Response({'message': 'Please provide both email and password'}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(request, username=email, password=password) # Use username=email
        
        if user is not None:
            login(request, user)
            return Response({
                'message': 'Login successful',
                'user': {
                    'email': user.email,
                    'username': user.username,
                    # Add any other user data you want to send to the frontend
                }
            }, status=status.HTTP_200_OK)
        else:
            return Response({'message': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

# Optional: Logout View
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import SessionAuthentication, BasicAuthentication
from django.contrib.auth import logout

class LogoutView(APIView):
    authentication_classes = [SessionAuthentication, BasicAuthentication] # Or TokenAuthentication if you use tokens
    permission_classes = [IsAuthenticated] # User must be authenticated to logout

    def post(self, request):
        logout(request)
        return Response({'message': 'Logged out successfully'}, status=status.HTTP_200_OK)
