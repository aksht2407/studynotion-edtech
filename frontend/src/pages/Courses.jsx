import React, { useEffect, useState } from 'react'
import { apiConnector } from '../services/apiconnector';
import { courseEndpoints } from '../services/apis';
import Course_Card from '../components/core/Catalog/Course_Card';
import CourseSlider from '../components/core/Catalog/CourseSlider';
import Footer from '../components/common/Footer';
import { useSelector } from "react-redux";
import RatingStars from '../components/common/RatingStars';
import GetAvgRating from '../utils/avgRating';
import { Link } from 'react-router-dom';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.profile);

  useEffect(() => {
    const fetchAllCourses = async () => {
      try {
        const response = await apiConnector("GET", courseEndpoints.GET_ALL_COURSE_API);
        if (response?.data?.success) {
          setCourses(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCourses();
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="bg-richblack-900 text-white">
      {/* Hero Section */}
      <div className="bg-richblack-800 px-4 py-16">
        <div className="mx-auto max-w-maxContentTab text-center">
          <h1 className="text-4xl font-bold text-richblack-5 mb-4">
            All Courses
          </h1>
          <p className="text-lg text-richblack-300 mb-8">
            Explore our comprehensive collection of courses and start your learning journey today
          </p>
          <Link 
            to="/catalog/development"
            className="bg-yellow-50 text-richblack-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-100 transition-all duration-200"
          >
            Browse by Category
          </Link>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="mx-auto max-w-maxContentTab px-4 py-12">
        <h2 className="text-3xl font-bold text-richblack-5 mb-8">
          All Available Courses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses?.length > 0 ? (
            courses.map((course, index) => (
              <Course_Card 
                course={course} 
                key={course._id} 
                Height={"h-[400px]"} 
              />
            ))
          ) : (
            <div className="col-span-full text-center py-16">
              <p className="text-xl text-richblack-300">
                No courses available at the moment.
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Courses;
