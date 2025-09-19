# calculator/views.py
from django.shortcuts import render
from django.http import JsonResponse
import json

def index(request):
    """
    Render the BMI calculator page.
    """
    return render(request, 'calculator/index.html')


def calculate_api(request):
   
    if request.method != 'POST':
        return JsonResponse({'error': 'POST required'}, status=400)

    try:
        data = json.loads(request.body)
        unit = data.get('unit')
        height = float(data.get('height'))
        weight = float(data.get('weight'))
    except Exception:
        return JsonResponse({'error': 'Invalid JSON or missing fields'}, status=400)

    # Validation
    if height <= 0 or weight <= 0:
        return JsonResponse({'error': 'Height and weight must be positive numbers'}, status=400)

    # Compute BMI
    if unit == 'metric':
        # if user sent cm, convert to meters (we assume same logic as client)
        height_m = height / 100 if height > 10 else height
        bmi = weight / (height_m * height_m)
    else:
        # imperial formula (lbs and inches)
        bmi = 703 * weight / (height * height)

    bmi_rounded = round(bmi, 1)

    # Determine category
    if bmi_rounded < 18.5:
        category = 'Underweight'
    elif bmi_rounded < 25:
        category = 'Normal'
    elif bmi_rounded < 30:
        category = 'Overweight'
    else:
        category = 'Obese'

    return JsonResponse({'bmi': bmi_rounded, 'category': category})

