from base import *
import collections,math
km=lambda a,b,c,d:(lambda h:2*6371*math.asin(math.sqrt(h)))(math.sin(math.radians(c-a)/2)**2+math.cos(math.radians(a))*math.cos(math.radians(c))*math.sin(math.radians(d-b)/2)**2)
