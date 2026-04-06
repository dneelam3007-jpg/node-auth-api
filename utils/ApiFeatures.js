class Apifeatures {
    constructor(query, queryStr) {
        this.query = query;
        this.queryStr = queryStr;
    }
    filter() {
        let queryObj = { ...this.queryStr };

        // REMOVE special fields
        const excludeFields = ['sort', 'page', 'limit', 'fields'];
        excludeFields.forEach(el => delete queryObj[el]);

        let queryString = JSON.stringify(queryObj);

        queryString = queryString.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);

        queryObj = JSON.parse(queryString);

        this.query = this.query.find(queryObj);
        return this;
    }
    sort() {
        if (this.queryStr.sort) {
            const sortBy = this.queryStr.sort.split(',').join(' ');
            //console.log(sortBy);
            this.query = this.query.sort(sortBy)

        } else {
            this.query = this.query.sort('releaseYear');

        }
        return this;
    }
    limitfields() {
        if (this.queryStr.fields) {
            const fields = this.queryStr.fields.split(',').join(' ');

            this.query = this.query.select(fields);
        }
        else {
            this.query = this.query.select('-__v');
        }
        return this;
    }
    paginate() {

        const page = this.queryStr.page * 1 || 1;
        const limit = this.queryStr.limit * 1 || 10;
        const skip = (page - 1) * limit;
        this.query = this.query.skip(skip).limit(limit);
        /* if(this.queryStr.page){
            const moviesCount=await Movie.countDocuments();
            if(skip>=moviesCount){
                throw new Error("This page is not found");
            }
        } */
        return this;
    }
}

module.exports = Apifeatures;