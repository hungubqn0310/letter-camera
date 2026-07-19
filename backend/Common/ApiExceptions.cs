namespace CameraRental.Api.Common;

public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message) { }
}

/// <summary>Vi phạm quy tắc nghiệp vụ, vd trùng lịch thiết bị, sai bước chuyển trạng thái.</summary>
public class ConflictException : Exception
{
    public ConflictException(string message) : base(message) { }
}

public class UnauthorizedAppException : Exception
{
    public UnauthorizedAppException(string message) : base(message) { }
}
