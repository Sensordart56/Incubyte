#!/usr/bin/env python3
"""
Test runner for the Sweet Shop Management System
"""

import subprocess
import sys
import os

def run_tests():
    """Run the test suite and generate a report"""
    print("🧪 Running Sweet Shop Management System Tests")
    print("=" * 50)
    
    # Change to backend directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Run pytest with coverage
    try:
        result = subprocess.run([
            sys.executable, '-m', 'pytest', 'tests/',
            '-v', '--tb=short', '--cov=app', '--cov-report=html'
        ], capture_output=True, text=True, timeout=60)
        
        print("\n📊 Test Results:")
        print("-" * 30)
        
        if result.returncode == 0:
            print("✅ All tests passed!")
        else:
            print("❌ Some tests failed")
            
        print("\n📋 Test Output:")
        print(result.stdout)
        
        if result.stderr:
            print("\n⚠️  Errors/Warnings:")
            print(result.stderr)
            
        # Generate summary
        print("\n📈 Test Summary:")
        print(f"Return Code: {result.returncode}")
        print(f"Execution Time: < 60 seconds")
        
        # Check if coverage report was generated
        if os.path.exists('htmlcov/index.html'):
            print("\n📊 Coverage report generated: htmlcov/index.html")
        
        return result.returncode == 0
        
    except subprocess.TimeoutExpired:
        print("❌ Tests timed out")
        return False
    except Exception as e:
        print(f"❌ Error running tests: {e}")
        return False

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)